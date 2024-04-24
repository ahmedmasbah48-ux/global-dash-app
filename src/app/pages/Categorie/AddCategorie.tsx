import {useState, ChangeEvent} from 'react'
import {useFormik} from 'formik'
import {useCategoriesContext} from '../../context/CategoriesContext'
import {apiUrl} from '../../helpers/Helpers'
import {categorySchema} from '../../helpers/validation/YupSchema'
import {initCategory} from '../../helpers/validation/FormikHelper'
import {compressAndAppendImage} from '@mbs-dev/react-image-compressor'
import {postNotify, frCustomeErrorNotify, errorNotify, slugGenerator} from '@mbs-dev/react-helpers'
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'

const AddCategorie: React.FC = () => {
  const [isloading, setIsLoading] = useState(false)
  const {categories} = useCategoriesContext()
  const {apiRequest} = useApiRequest()

  const checkImageAndPostData = async (formData: FormData) => {
    try {
      setIsLoading(true)
      // if (!formik.values.parent) {
      //   if (formik.values.image) {
      //     await compressAndAppendImage(
      //       formik.values.image as unknown as File,
      //       formData,
      //       'imageFile',
      //       0.4
      //     )
      //   } else {
      //     errorNotify('Selecionner une image')
      //     setIsLoading(false)
      //     return
      //   }
      // }

      const response = await apiRequest({
        route: `${apiUrl}/categories`,
        method: 'POST',
        data: formData,
      })

      if (response.status === 201) {
        postNotify('Categorie')
        setIsLoading(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const formik = useFormik({
    initialValues: initCategory,
    validationSchema: categorySchema(categories),
    onSubmit: async (values) => {
      setIsLoading(true)

      const formData = new FormData()
      formData.append('title', values.title)
      formData.append('description', values.description)
      formData.append('parent', values.parent ? values.parent : '')

      const checkSlug = slugGenerator(values.title)
      const parentData = categories.find((c) => c.id === Number(values.parent))

      if (values.parent !== '') {
        const checkSubCategorieResponse = await apiRequest({
          route: `${apiUrl}/check-subcategorie/${checkSlug}`,
          method: 'GET',
        })

        if (checkSubCategorieResponse.status === 200) {
          if (checkSubCategorieResponse.data.message === 'Found') {
            if (Number(checkSubCategorieResponse.data.parent_id) !== Number(parentData?.id)) {
              const checkSlugParentResponse = await apiRequest({
                route: `${apiUrl}/check-categorie-by-parent/${checkSlug}/${parentData?.id}`,
                method: 'GET',
              })

              if (checkSlugParentResponse.status === 200) {
                if (checkSlugParentResponse.data.message === 'Found') {
                  errorNotify('Sous Categorie déjâ exist')
                  setIsLoading(false)
                } else {
                  const slug = `${parentData?.slug}-${slugGenerator(values.title)}`

                  const checkSlugParentResponse = await apiRequest({
                    route: `${apiUrl}/check-categorie-by-parent/${slug}/${parentData?.id}`,
                    method: 'GET',
                  })

                  if (checkSlugParentResponse.status === 200) {
                    if (checkSlugParentResponse.data.message === 'Found') {
                      errorNotify('Sous Categorie déjâ exist')
                      setIsLoading(false)
                    } else {
                      const slug = `${parentData?.slug}-${slugGenerator(values.title)}`
                      formData.append('slug', slug)
                      checkImageAndPostData(formData)
                    }
                  } else {
                    frCustomeErrorNotify()
                    setIsLoading(false)
                  }
                }
              } else {
                frCustomeErrorNotify()
                setIsLoading(false)
              }
            } else {
              errorNotify('Sous Categorie déjâ exist')
              setIsLoading(false)
            }
          } else {
            const checkCategorieResponse = await apiRequest({
              route: `${apiUrl}/check-categorie/${checkSlug}`,
              method: 'GET',
            })

            if (checkCategorieResponse.status === 200) {
              if (checkCategorieResponse.data.message === 'Found') {
                const slug = `${parentData?.slug}-${slugGenerator(values.title)}`
                formData.append('slug', slug)
                checkImageAndPostData(formData)
              } else {
                const slug = slugGenerator(values.title)
                formData.append('slug', slug)
                checkImageAndPostData(formData)
              }
            } else {
              frCustomeErrorNotify()
              setIsLoading(false)
            }
          }
        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }
      } else {
        const checkCategorieResponse = await apiRequest({
          route: `${apiUrl}/check-categorie/${checkSlug}`,
          method: 'GET',
        })

        if (checkCategorieResponse.status === 200) {
          if (checkCategorieResponse.data.message === 'Found') {
            errorNotify('Categorie déjâ exist')
            setIsLoading(false)
          } else {
            const slug = slugGenerator(values.title)
            formData.append('slug', slug)
            checkImageAndPostData(formData)
          }
        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }
      }
    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='category' label='Ajouter Unne Categorie' />

      <div id='category' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-12'>
                <div className='row'>
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Nom de categorie
                    </label>

                    <input
                      type='text'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Nom de categorie'
                      {...formik.getFieldProps('title')}
                    />
                    {formik.touched.title && formik.errors.title && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.title}</div>
                      </div>
                    )}
                  </div>
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Parent</label>

                    <select
                      // name="categorie"
                      className='form-select'
                      value={formik.values.parent}
                      onChange={(event) => {
                        formik.setFieldValue('parent', event.target.value)
                      }}
                    >
                      <option value='parent'>Parent</option>
                      {categories.map((categorie: any, index) => {
                        return (
                          <option key={index} value={categorie.id}>
                            {categorie.title}
                          </option>
                        )
                      })}
                    </select>
                    {formik.touched.parent && formik.errors.parent && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.parent}</div>
                      </div>
                    )}
                  </div>

                  {/* <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Image</label>

                    <input
                      type="file"
                      name="image"
                      accept=".png, .jpg, .jpeg, .webp"
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {

                        if (e.target.files && e.target.files[0]) {
                          setFile(URL.createObjectURL(e.target.files[0]))
                          setImage(e.target.files[0])
                          formik.setFieldValue('image', e.target.files[0])
                        }
                      }} />
                    {formik.touched.image && formik.errors.image && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.image}</div>
                      </div>
                    )}


                  </div> */}
                </div>
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>

                <textarea
                  rows={5}
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Description'
                  {...formik.getFieldProps('description')}
                ></textarea>
                {formik.touched.description && formik.errors.description && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.description}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddCategorie
