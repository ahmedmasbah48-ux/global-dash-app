import { useEffect, useState } from 'react'
import { KTSVG } from '../../../_metronic/helpers'
import { Link } from 'react-router-dom'
import { notify, TruncateText } from '@mbs-dev/react-helpers'
import { VariantProps, VariantUrlParamsProps } from '../../helpers/Props'
import { Loading } from '../../components/Loading/Loading'
import { useCategoriesContext } from '../../context/CategoriesContext'
import { HiOutlineRefresh } from 'react-icons/hi'
import { Pagination } from '@mui/material'
import { apiUrl, variantIconUrl, variantImgUrl } from '../../helpers/Helpers'
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'
import useApiRequest from '@mbs-dev/api-request'
import LoadingScreen from '../../components/Loading/LoadingScreen'

const VariantList: React.FC = () => {

  const [variants, setVariants] = useState<VariantProps[]>([])
  const { apiRequest } = useApiRequest()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(false)
  const { categories } = useCategoriesContext()
  // const [marques, setMarques] = useState<MarqueProps[]>([])
  const storedUrl = localStorage.getItem('lastVarResponseUrl')
  const storedParams = localStorage.getItem('varParams')
  let urlParams: VariantUrlParamsProps
  if (storedParams) {
    urlParams = JSON.parse(storedParams)
  }



  // Pagination state
  const [isFilter, setIsFilter] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filterCurrentPage, setFilterCurrentPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)
  const [defaultPage, setDefaultPage] = useState(1)

  // Filter state
  const [selectedCategory, setSelectedCategory] = useState('')
  const [variantLabel, setVariantLabel] = useState('')
  const [variantReference, setVariantReference] = useState('')
  const [variantDisponibilite, setVariantDisponibilite] = useState('')
  const [variantMarque, setVariantMarque] = useState('')
  const [variantSubCategory, setVariantSubCategory] = useState('')
  const [inputFilter, setInputFilter] = useState(false)
  const [productTitle, setProductTitle] = useState('')

  const filterConditions = variantMarque !== '' || variantLabel !== '' || productTitle !== '' || variantReference !== '' || variantDisponibilite !== '' || selectedCategory !== ''

  const stored = localStorage.getItem('storedVarPage')
  useEffect(() => {
    if (stored) {
      setCurrentPage(Number(stored))
    }
  }, [])

  const fetchMarquesData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/marques.json`,
        method: 'GET',
      })

      // setMarques(response.data)
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  const handleCategoryChange = (event: { target: { value: React.SetStateAction<string> } }) => {
    setSelectedCategory(event.target.value)
  }

  const subCategories = categories.find(category => category.id === Number(selectedCategory))?.subCategory || []

  const fetchData = async () => {
    try {
      setIsLoadingData(true)
      const response = await axios.get(`${apiUrl}/variants.jsonld`, {
        params: {
          page: currentPage,
          itemsPerPage: 10
        },
        headers: {
          Accept: 'application/ld+json'
        }
      })
      if (response.status === 200) {
        setVariants(response.data['hydra:member'])
        setTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
        setIsLoadingData(false)
      } else {
        notify.frCustomeErrorNotify()
        setIsLoadingData(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoadingData(false)
    }
  }

  const filterData = async () => {
    setIsFilter(true)
    setIsLoading(true)

    try {
      const config: AxiosRequestConfig = {
        url: `${apiUrl}/variants.jsonld`,
        params: {
          label: variantLabel || null,
          disponibilite: variantDisponibilite || null,
          reference: variantReference || null,
          'product.title': productTitle || null,
          'product.marque': variantMarque || null,
          'product.categorie': variantSubCategory || selectedCategory || null,
          page: filterCurrentPage,
          itemsPerPage: 10
        },
        headers: {
          'Accept': 'application/ld+json',
        },
      }

      const filteredParams = Object.entries(config.params)
        .filter(([key, value]) => value !== null && value !== undefined)
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {})

      const response: AxiosResponse = await axios.get(config.url as string,
        {
          params: filteredParams,
          headers: config.headers,
        },
      )

      if (response.status === 200) {
        const requestUrl = `${config.url}?${new URLSearchParams(filteredParams).toString()}`
        localStorage.setItem('lastVarResponseUrl', requestUrl)
        localStorage.setItem('varParams', JSON.stringify(filteredParams))

        setIsLoading(false)
        setVariants(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const DeleteVariant = async (variantId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/variants/${variantId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        notify.deleteNotify('Variant')
        if (filterConditions) {
          filterData()
        } else {
          fetchData()
        }
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  function handlePageChange(event: any, value: any) {
    setCurrentPage(value)
    localStorage.setItem('storedVarPage', String(value))
  }

  function handleFilterPageChange(event: any, value: any) {
    setFilterCurrentPage(value)
    localStorage.setItem('storedVarPage', String(value))
  }

  useEffect(() => {
    fetchMarquesData()
  }, [])

  useEffect(() => {
    if (!storedUrl) {
      fetchData()
    }

  }, [currentPage])

  useEffect(() => {
    if (isFilter) {
      filterData()
    }
  }, [filterCurrentPage])

  useEffect(() => {
    if (filterConditions) {
      setInputFilter(true)
    }
  }, [variantMarque, variantLabel, productTitle, variantReference, variantDisponibilite, selectedCategory])

  const filterStoredData = async (url: string) => {
    setIsFilter(true)
    setIsLoading(true)
    if (urlParams['product.title']) {
      setVariantLabel(urlParams['product.title'])
    }
    if (urlParams.label) {
      setVariantLabel(urlParams.label)
    }
    if (urlParams.reference) {
      setVariantReference(urlParams.reference)
    }
    if (urlParams['product.marque']) {
      setVariantMarque(urlParams['product.marque'])
    }
    if (Number(urlParams['product.categorie']) > 10) {
      setVariantSubCategory(urlParams['product.categorie'])
    } else {
      setSelectedCategory(urlParams['product.categorie'])
    }
    if (urlParams.disponibilite) {
      setVariantDisponibilite(urlParams.disponibilite)
    }
    if (urlParams.page) {
      setFilterCurrentPage(urlParams.page)
    }

    try {
      const response = await axios.get(url, {
        headers: {
          Accept: 'application/ld+json'
        }
      })

      if (response.status === 200) {
        setIsLoading(false)
        setVariants(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (storedUrl) {
      filterStoredData(storedUrl)
    }
  }, [])

  const resetFilter = () => {
    setVariantLabel('')
    setProductTitle('')
    setVariantReference('')
    setVariantDisponibilite('')
    setVariantMarque('')
    setSelectedCategory('')
    setVariantSubCategory('')
    setIsFilter(false)
    setInputFilter(false)
    setCurrentPage(1)
    setFilterCurrentPage(1)
    localStorage.removeItem('storedVarPage')
    localStorage.removeItem('lastVarResponseUrl')
    localStorage.removeItem('varParams')
    setDefaultPage(1)
    fetchData()
  }

  const changeDisponibilite = async (variantId: number, disponibilite: string) => {
    try {

      const formData = new FormData()
      formData.append('id', String(variantId))
      formData.append('disponibilite', disponibilite)

      const response = await apiRequest({
        route: `${apiUrl}/update-variant-disponibilite`,
        method: 'POST',
        data: formData
      })

      if (response.status === 200) {
        if (disponibilite === 'enstock') {


          if (filterConditions) {
            filterData()
          } else {
            fetchData()
          }
          notify.successNotify("La Variante a été mis en enstock ")
        }
        if (disponibilite === 'rupture') {


          if (filterConditions) {
            filterData()
          } else {
            fetchData()
          }
          notify.successNotify("La Variante a été mis en rupture")
        }
      }

    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  return (

    <>
      {/* Start Filter Card */}
      <div className={`card mb-4 py-5`}>

        <div className='card-body py-3'>
          <div className="container">
            <div className="row justify-content-start align-items-center">

              <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Reference
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Reference'
                  value={variantReference}
                  onChange={(e) => setVariantReference(e.target.value)} />

              </div>

              <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Nom de Variant
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Nom de Variant'
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)} />

              </div>

              <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Nom de Produit
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Nom de Produit'
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)} />
              </div>

              <div className="row justify-content-start align-items-center">
                <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Marque</label>
                  <select
                    name="marque"
                    className="form-select"
                    value={variantMarque}
                    onChange={(e) => setVariantMarque(e.target.value)}
                  >
                    <option value="">Marque</option>
                    {/* {marques.map((marque: any, index) => {
                      return (
                        <option key={index} value={marque.id}>
                          {marque.title}
                        </option>
                      )
                    })} */}
                  </select>
                </div>

                <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Categorie</label>
                  <select
                    name="categorie"
                    className="form-select"
                    onChange={handleCategoryChange}
                    value={selectedCategory}
                  >
                    <option value="" disabled>Categorie</option>
                    {categories.map((categorie: any, index) => {
                      return (
                        <option key={index} value={categorie.id}>
                          {categorie.title}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                  <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Sous Categorie</label>
                  <select
                    className="form-select"
                    onChange={(e) => setVariantSubCategory(e.target.value)}
                    value={variantSubCategory}
                  >
                    <option value="">Sous Categorie</option>
                    {subCategories.map((subCategory) => (
                      <option key={subCategory.id} value={subCategory.id}>
                        {subCategory.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Start Disponibilite */}
              <div className="row">
                <div className="col-md-6 col-lg-6 col-xl-6 col-12">
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                    Disponibilite
                  </label>
                  <div className='form-check form-check-custom form-check-solid form-check-info'>

                    <input
                      type='checkbox'
                      name='disponibilite'
                      id='all'
                      className='form-check-input scale-1'
                      checked={variantDisponibilite === ''}
                      onChange={() => setVariantDisponibilite('')}
                      value={''}
                    />
                    <label htmlFor='' className='ms-3 col-form-label fw-bold fs-5'>
                      Toutes
                    </label>

                    <input
                      type='checkbox'
                      name='disponibilite'
                      id='enstock'
                      className='form-check-input ms-4 scale-1'
                      checked={variantDisponibilite === 'enstock'}
                      onChange={() => setVariantDisponibilite('enstock')}
                      value={'enstock'}
                    />
                    <label htmlFor='enstock' className='ms-3 col-form-label fw-bold fs-5'>
                      En Stock
                    </label>


                    <input
                      type='checkbox'
                      name='disponibilite'
                      id='rupture'
                      className='form-check-input ms-4 scale-1'
                      checked={variantDisponibilite === 'rupture'}
                      onChange={() => setVariantDisponibilite('rupture')}
                      value={'rupture'}
                    />
                    <label htmlFor='rupture' className='ms-3 col-form-label fw-bold fs-5'>
                      Rupture
                    </label>

                  </div>
                </div>
              </div>
              {/* End Disponibilite */}

              <div className="reset-filter ">
                <div className="ico" onClick={resetFilter}>
                  <HiOutlineRefresh className='filter-icon sshadow' />
                </div>
              </div>

            </div>

            <div className="row justify-content-start align-items-center">
              <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                {
                  !isLoading ?
                    <>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6 '>
                      </label>
                      <button className='btn btn-light-primary me-3 fw-bold mt-4' onClick={filterData} disabled={!inputFilter} >
                        <KTSVG path='/media/icons/duotune/general/gen031.svg' className='svg-icon-2' />
                        Filtrer
                      </button>

                    </>

                    :
                    <div className="me-3 mt-4 d-flex justify-content-start">
                      <Loading />
                    </div>
                }
              </div>
            </div>
          </div>
        </div>

      </div>
      {/* End Filter Card */}

      {isLoadingData ?
        <div className="card">
          <LoadingScreen />
        </div>
        :
        <div className={`card`}>
          <div className='card-header border-0 pt-5'>
            <h3 className='card-title align-items-start flex-column'>
              <span className='card-label fw-bold fs-3 mb-1'>Liste Des Variantes</span>
            </h3>
            <div className='card-toolbar'>
              <Link to='/variant/add-variant' className='btn btn-sm btn-light-primary'>
                <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
                Nouveau Variant
              </Link>
            </div>
          </div>
          <div className='card-body py-3'>
            <div className='table-responsive'>
              <table className='table align-middle gs-0 gy-4'>
                <thead>
                  <tr className='fw-bold text-muted bg-light'>
                    <th className='ps-4 min-w-100px rounded-start'>Icon</th>
                    <th className='ps-4 min-w-100px rounded-start'>Image</th>
                    <th className='min-w-100px'>Reference</th>
                    <th className='min-w-150px'>Label</th>
                    <th className='min-w-200px'>Product</th>
                    <th className='min-w-100px'>Prix</th>
                    <th className='min-w-150px'>Disponibilite</th>
                    <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((item) => {
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className='d-flex align-items-center'>
                            <div className='symbol symbol-50px w-100'>
                              <img
                                src={`${variantIconUrl}/${item.icon}`}
                                className='w-100 of-scale-down'
                                alt=''
                              />
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className='d-flex align-items-center'>
                            <div className='symbol symbol-50px'>
                              <img
                                src={`${variantImgUrl}/${item.image}`}
                                className='w-100'
                                alt=''
                              />
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            {item.reference}
                          </span>
                        </td>

                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            {item.label}
                          </span>
                        </td>

                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            {<TruncateText text={item.product.title} maxLength={50} />}
                          </span>
                        </td>


                        <td>
                          <span className='text-info fw-bold text-primary d-block mb-1 fs-6'>
                            {item.sellingPrice} DH
                          </span>
                        </td>

                        <td className=''>
                          {item.disponibilite === 'enstock' ?
                            <div className='form-check form-switch form-switch-sm form-check-custom form-check-success '>
                              <input
                                className='form-check-input form-check-input-true'
                                type='checkbox'
                                value='rupture'
                                name='disponibilite'
                                onChange={() => changeDisponibilite(item.id, 'rupture')}
                                checked={item.disponibilite === 'enstock' ? true : false}
                              />
                              <label className='form-check-label fw-bold'>En Stock</label>
                            </div>
                            :
                            <div className='form-check form-switch form-switch-sm form-check-custom form-check-danger'>
                              <input
                                className='form-check-input form-check-input-false'
                                type='checkbox'
                                value='enstock'
                                name='disponibilite'
                                onChange={() => changeDisponibilite(item.id, 'enstock')}
                                checked={item.disponibilite === 'enstock'}
                              />
                              <label className='form-check-label fw-bold'>Rupture</label>
                            </div>
                          }
                        </td>

                        <td className='d-none'>
                          {item.disponibilite === 'enstock' ?
                            <span className='badge badge-light-success fs-6 fw-bold px-4 c-pointer' onClick={() => changeDisponibilite(item.id, 'rupture')}>
                              En stock
                            </span>
                            :
                            <span className='badge badge-light-danger fs-6 fw-bold px-4 c-pointer' onClick={() => changeDisponibilite(item.id, 'enstock')}>
                              Rupture
                            </span>
                          }
                        </td>

                        <td className='text-end'>
                          <Link to={`/variant/update-variant/${item.id}`} className='btn btn-icon btn-light-primary btn-sm me-3'>
                            <i className='bi bi-pen-fill fs-4'></i>
                          </Link>
                          <button onClick={() => DeleteVariant(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                            <i className='bi bi-trash-fill fs-4'></i>
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {
            isFilter
              ? <Pagination
                count={filterTotalPages}
                page={filterCurrentPage}
                color='primary'
                onChange={handleFilterPageChange}
                className='d-flex justify-content-center'
              />
              :
              <Pagination
                count={totalPages}
                page={currentPage}
                color='primary'
                onChange={handlePageChange}
                className='d-flex justify-content-center'
              />
          }
        </div>
      }

      {/* Start Page Number */}
      <div className={`card mt-2 d-none`}>

        <div className='card-body p-1'>
          <div className="container">
            <div className="row justify-content-center align-items-center">

              <div className="col-4 money">
                <input
                  type="text"
                  placeholder='Numéro de page'
                  min={1}
                  defaultValue={defaultPage}
                  className='form-control form-control-lg form-control-dark'
                  onChange={(e) => {
                    const inputText = e.target.value
                    const numbersOnly = inputText.replace(/\D/g, '')
                    if (Number(numbersOnly) !== 0 && numbersOnly.length > 0 && Number(numbersOnly) <= Number(totalPages)) {
                      setCurrentPage(Number(numbersOnly))
                      if (isFilter) {
                        setFilterCurrentPage(Number(numbersOnly))
                      }
                      setDefaultPage(Number(numbersOnly))
                      localStorage.setItem('storedVarPage', numbersOnly)
                    }
                    e.target.value = numbersOnly
                  }} />
              </div>

            </div>
          </div>
        </div>

      </div>
      {/* End Page Number */}
    </>
  )
}

export default VariantList